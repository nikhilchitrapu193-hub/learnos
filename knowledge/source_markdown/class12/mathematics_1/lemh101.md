

# **Chapter 1** 

## **RELATIONS AND FUNCTIONS** 

v **_There is no permanent place in the world for ugly mathematics ... . It may be very hard to define mathematical beauty but that is just as true of beauty of any kind, we may not know quite what we mean by a beautiful poem, but that does not prevent us from recognising one when we read it. — G. H. HARDY_** v 

### **1.1  Introduction** 

Recall that the notion of relations and functions, domain, co-domain and range have been introduced in Class XI along with different types of specific real valued functions and their graphs. The concept of the term ‘relation’ in mathematics has been drawn from the meaning of relation in English language, according to which two objects or quantities are related if there is a recognisable connection or link between the two objects or quantities. Let  A be the set of students of Class XII of a school and B be the set of students of Class XI of the same school. Then some of the examples of relations from A to B are 

- (i) {( _a_ , _b_ ) ∈ A × B: _a_ is brother of _b_ }, 



<!-- Start of picture text -->
Lejeune Dirichlet<br><!-- End of picture text -->

- (ii) {( _a_ , _b_ ) ∈ A × B: _a_ is sister of _b_ }, 

- (iii) {( _a_ , _b_ ) ∈ A × B: age of _a_ is greater than age of _b_ }, 

- (iv) {( _a_ , _b_ ) ∈ A × B: total marks obtained by _a_ in the final examination is less than the total marks obtained by _b_ in the final examination}, 

- (v) {( _a_ , _b_ ) ∈ A × B: _a_ lives in the same locality as _b_ }.  However, abstracting from this, we define mathematically a relation R from A to B as an arbitrary subset of A × B. 

If ( _a_ , _b_ ) ∈ R, we say that _a_ is related to _b_ under the relation R and we write as _a_ R _b_ . In general, ( _a_ , _b_ ) ∈ R, we do not bother whether there is a recognisable connection or link between _a_ and _b_ . As seen in Class XI, functions are special kind of relations. 

In this chapter, we will study different types of relations and functions, composition of functions, invertible functions and binary operations. 

Reprint 2026-27 

2 MATHEMATICS 

### **1.2  Types of Relations** 

In this section, we would like to study different types of relations. We know that a relation in a set A is a subset of A × A. Thus, the empty set φ and A × A are two extreme relations. For illustration, consider a relation R in the set A = {1, 2, 3, 4} given by R = {( _a_ , _b_ ): _a_ – _b_ = 10}. This is the empty set, as no pair ( _a_ , _b_ ) satisfies the condition ′ _a_ – _b_ = 10. Similarly, R = {( _a_ , _b_ ) : | _a_ – _b_ | ≥ 0} is the whole set A × A, as all pairs ( _a_ , _b_ ) in A × A satisfy | _a_ – _b_ | ≥ 0. These two extreme examples lead us to the following definitions. 

**Definition 1** A relation R in a set A is called _empty relation_ , if no element of A is related to any element of A, i.e., R = φ ⊂ A × A. 

**Definition 2** A relation R in a set A is called _universal relation_ , if each element of A is related to every element of A, i.e., R = A × A. 

Both the empty relation and the universal relation are some times called _trivial relations_ . 

**Example 1** Let A be the set of all students of a boys school. Show that the relation R in A given by R = {( _a_ , _b_ ) : _a_ is sister of _b_ } is the empty relation and R′ = {( _a_ , _b_ ) : the difference between heights of _a_ and _b_ is less than 3 meters} is the universal relation. 

**Solution** Since the school is boys school, no student of the school can be sister of any student of the school. Hence, R = φ, showing that R is the empty relation. It is also obvious that the difference between heights of any two students of the school has to be less than 3 meters. This shows that R′ = A × A is the universal relation. 

**_Remark_** In Class XI, we have seen two ways of representing a relation, namely raster method and set builder method. However, a relation R in the set {1, 2, 3, 4} defined by R = {( _a_ , _b_ ) : _b_ = _a_ + 1} is also expressed as _a_ R _b_ if and only if _b_ = _a_ + 1 by many authors. We may also use this notation, as and when convenient. 

If ( _a_ , _b_ ) ∈ R, we say that _a_ is related to _b_ and we denote it as _a_ R _b_ . 

One of the most important relation, which plays a significant role in Mathematics, is an _equivalence relation_ . To study equivalence relation, we first consider three types of relations, namely reflexive, symmetric and transitive. 

**Definition 3** A relation R in a set A is called 

- (i) _reflexive_ , if ( _a_ , _a_ ) ∈ R, for every _a_ ∈ A, 

- (ii) _symmetric_ , if ( _a_ 1, _a_ 2) ∈ R implies that ( _a_ 2, _a_ 1) ∈ R, for all _a_ 1, _a_ 2 ∈ A. 

- (iii) _transitive_ , if ( _a_ 1, _a_ 2) ∈ R and ( _a_ 2, _a_ 3) ∈ R implies that ( _a_ 1, _a_ 3) ∈ R, for all _a_ 1, _a_ 2, _a_ ∈ A. 3 

Reprint 2026-27 

RELATIONS AND FUNCTIONS 

3 

**Definition 4** A relation R in a set A is said to be an _equivalence relation_ if R is reflexive, symmetric and transitive. 

**Example 2** Let T be the set of all triangles in a plane with R a relation in T given by R = {(T1, T2) : T1 is congruent to T2}. Show that R is an equivalence relation. 

**Solution** R is reflexive, since every triangle is congruent to itself. Further, (T1, T2) ∈ R ⇒ T1 is congruent to T2 ⇒ T2 is congruent to T1 ⇒ (T2, T1) ∈ R. Hence, R is symmetric. Moreover, (T1, T2), (T2, T3) ∈ R ⇒ T1 is  congruent to T2 and T2 is congruent to T3 ⇒ T1 is congruent to T3 ⇒ (T1, T3) ∈ R. Therefore, R is an equivalence relation. 

**Example 3** Let L be the set of all lines in a plane and R be the relation in L defined as R = {(L1, L2) : L1 is perpendicular to L2}. Show that R is symmetric but neither reflexive nor transitive. 

**Solution** R is not reflexive, as a line L1 can not be perpendicular to itself, i.e., (L1, L1) ∉ R. R is symmetric as (L1, L2) ∈ R 

⇒ L1 is perpendicular to L2 ⇒ L2 is perpendicular to L1 ⇒ (L2, L1) ∈ R. 

R is not transitive. Indeed, if L1 is perpendicular to L2 and **Fig 1.1** L2 is perpendicular to L3, then L1 can never be perpendicular to L3. In fact, L1 is parallel to L3, i.e., (L1, L2) ∈ R, (L2, L3) ∈ R but (L1, L3) ∉ R. 

**Example 4** Show that the relation R in the set {1, 2, 3} given by R = {(1, 1), (2, 2), (3, 3), (1, 2), (2, 3)} is reflexive but neither symmetric nor transitive. 

**Solution** R is reflexive, since (1, 1), (2, 2) and (3, 3) lie in R. Also, R is not symmetric, as (1, 2) ∈ R but (2, 1) ∉ R. Similarly, R is not transitive, as (1, 2) ∈ R and (2, 3) ∈ R but (1, 3) ∉ R. 

**Example 5** Show that the relation R in the set **Z** of integers given by 



is an equivalence relation. 

**Solution** R is reflexive, as 2 divides ( _a_ – _a_ ) for all _a_ ∈ **Z** . Further, if ( _a, b_ ) ∈ R, then 2 divides _a_ – _b_ . Therefore, 2 divides _b_ – _a_ . Hence, ( _b_ , _a_ ) ∈ R, which shows that R is symmetric. Similarly, if ( _a_ , _b_ ) ∈ R and ( _b_ , _c_ ) ∈ R, then _a_ – _b_ and _b_ – _c_ are divisible by 2. Now, _a_ – _c_ = ( _a_ – _b_ ) + ( _b_ – _c_ ) is even (Why?). So, ( _a_ – _c_ ) is divisible by 2. This shows that R is transitive. Thus, R is an equivalence relation in **Z** . 

Reprint 2026-27 

#### 4 MATHEMATICS 

In Example 5, note that all even integers are related to zero, as (0, ± 2), (0, ± 4) etc., lie in R and no odd integer is related to 0, as (0, ± 1), (0, ± 3) etc., do not lie in R. Similarly, all odd integers are related to one and no even integer is related to one. Therefore, the set E of all even integers and the set O of all odd integers are subsets of **Z** satisfying following conditions: 

- (i) All elements of E are related to each other and all elements of O are related to each other. 

- (ii) No element of E is related to any element of O and vice-versa. 

- (iii) E and O are disjoint and **Z** = E ∪ O. 

The subset E is called the _equivalence class containing zero_ and is denoted by [0]. Similarly, O is the equivalence class containing 1 and is denoted by [1]. Note that [0] ≠ [1], [0] = [2 _r_ ] and [1] = [2 _r_ + 1], _r_ ∈ **Z** . Infact, what we have seen above is true for an arbitrary equivalence relation R in a set X. Given an arbitrary equivalence relation R in an arbitrary set X, R divides X into mutually disjoint subsets A _i_ called partitions or subdivisions  of X satisfying: 

- (i) all elements of A _i_ are related to each other, for all _i_ . 

- (ii) no element of A _i_ is related to any element of A _j_ , _i_ ≠ _j_ . 

- (iii) ∪ A _j_ = X and A _i_ ∩ A _j_ = φ, _i_ ≠ _j_ . 

The subsets A _i_ are called _equivalence classes_ . The interesting part of the situation is that we can go reverse also. For example, consider a subdivision of the set **Z** given by three mutually disjoint subsets A1, A2 and A3 whose union is **Z** with 



A2 = { _x_ ∈ **Z** : _x_ – 1 is a multiple of 3} = {..., – 5, – 2, 1, 4, 7, ...} A3 = { _x_ ∈ **Z** : _x_ – 2 is a multiple of 3} = {..., – 4, – 1, 2, 5, 8, ...} 

Define a relation R in **Z** given by R = {( _a_ , _b_ ) : 3 divides _a_ – _b_ }. Following the arguments similar to those used in Example 5, we can show that R is an equivalence relation. Also, A1 coincides with the set of all integers in **Z** which are related to zero, A2 coincides with the set of all integers which are related to 1 and A3 coincides with the set of all integers in **Z** which are related to 2. Thus, A1 = [0], A2 = [1] and A3 = [2]. In fact, A1 = [3 _r_ ], A2 = [3 _r_ + 1] and A3 = [3 _r_ + 2], for all _r_ ∈ **Z** . 

**Example 6** Let R be the relation defined in the set A = {1, 2, 3, 4, 5, 6, 7} by R = {( _a_ , _b_ ) : both _a_ and _b_ are either odd or even}. Show that R is an equivalence relation. Further, show that all the elements of the subset {1, 3, 5, 7} are related to each other and all the elements of the subset {2, 4, 6} are related to each other, but no element of the subset {1, 3, 5, 7} is related to any element of the subset {2, 4, 6}. 

Reprint 2026-27 

RELATIONS AND FUNCTIONS 

5 

**Solution** Given any element _a_ in A, both _a_ and _a_ must be either odd or even, so that ( _a_ , _a_ ) ∈ R. Further, ( _a_ , _b_ ) ∈ R ⇒ both _a_ and _b_ must be either odd or even ⇒ ( _b_ , _a_ ) ∈ R. Similarly, ( _a_ , _b_ ) ∈ R and ( _b_ , _c_ ) ∈ R ⇒ all elements _a_ , _b_ , _c_ , must be either even or odd simultaneously ⇒ ( _a_ , _c_ ) ∈ R. Hence, R is an equivalence relation. Further, all the elements of {1, 3, 5, 7} are related to each other, as all the elements of this subset are odd. Similarly, all the elements of the subset {2, 4, 6} are related to each other, as all of them are even. Also, no element of the subset {1, 3, 5, 7} can be related to any element of {2, 4, 6}, as elements of {1, 3, 5, 7} are odd, while elements of {2, 4, 6} are even. 

### **<mark>EXERCISE 1.1</mark>** 

**1.** Determine whether each of the following relations are reflexive, symmetric and transitive: 

   - (i) Relation R in the set A = {1, 2, 3, ..., 13, 14} defined as 

         - R = {( _x_ , _y_ ) : 3 _x_ – _y_ = 0} 

   - (ii) Relation R in the set **N** of natural numbers defined as 

      - R = {( _x_ , _y_ ) : _y_ = _x_ + 5 and _x_ < 4} 

   - (iii) Relation R in the set A = {1, 2, 3, 4, 5, 6} as 



- (iv) Relation R in the set **Z** of all integers defined as 



   - (v) Relation R in the set A of human beings in a town at a particular time given by 

      - (a)  R = {( _x_ , _y_ ) : _x_ and _y_ work at the same place} 

      - (b)  R = {( _x_ , _y_ ) : _x_ and _y_ live in the same locality} 

      - (c)  R = {( _x_ , _y_ ) : _x_ is exactly 7 cm taller than _y_ } 

      - (d)  R = {( _x_ , _y_ ) : _x_ is wife of _y_ } 

      - (e)  R = {( _x_ , _y_ ) : _x_ is father of _y_ } 

**2.** Show that the relation R in the set **R** of real numbers, defined as R = {( _a_ , _b_ ) : _a_ ≤ _b_<sup>2</sup> } is neither reflexive nor symmetric nor transitive. 

**3.** Check whether the relation R defined in the set {1, 2, 3, 4, 5, 6} as R = {( _a_ , _b_ ) : _b = a_ + 1} is reflexive, symmetric or transitive. 

**4.** Show that the relation R in **R** defined as R = {( _a_ , _b_ ) : _a_ ≤ _b_ }, is reflexive and transitive but not symmetric. 

**5.** Check whether the relation R in **R** defined by R = {( _a_ , _b_ ) : _a_ ≤ _b_<sup>3</sup> } is reflexive, symmetric or transitive. 

Reprint 2026-27 

#### 6 MATHEMATICS 

**6.** Show that the relation R in  the set {1, 2, 3} given by R = {(1, 2), (2, 1)} is symmetric but neither reflexive nor transitive. 

**7.** Show that the relation R in the set A of all the books in a library of a college, given by R = {( _x_ , _y_ ) : _x_ and _y_ have same number of pages} is an equivalence relation. 

**8.** Show that the relation R in the set A = {1, 2, 3, 4, 5} given by 

R = {( _a_ , _b_ ) : | _a_ – _b_ | is even}, is an equivalence relation. Show that all the elements of {1, 3, 5} are related to each other and all the elements of {2, 4} are related to each other. But  no element of {1, 3, 5} is related to any element of {2, 4}. 

**9.** Show that each of the relation R in the set A = { _x_ ∈ **Z** : 0 ≤ _x_ ≤ 12}, given by 

   - (i) R = {( _a_ , _b_ ) : | _a_ – _b_ | is a multiple of 4} 

   - (ii) R = {( _a_ , _b_ ) : _a_ = _b_ } 

is an equivalence relation. Find the set of all elements related to 1 in each case. 

**10.** Give an example of a relation. Which is 

   - (i) Symmetric but neither reflexive nor transitive. 

   - (ii) Transitive but neither reflexive nor symmetric. 

   - (iii) Reflexive and symmetric but not transitive. 

   - (iv) Reflexive and transitive but not symmetric. 

   - (v) Symmetric and transitive but not reflexive. 

**11.** Show that the relation R in the set A of points in a plane given by R = {(P, Q) : distance of the point P from the origin is same as the distance of the point Q from the origin}, is an equivalence relation. Further, show that the set of all points related to a point P ≠ (0, 0) is the circle passing through P with origin as centre. 

**12.** Show that the relation R defined in the set A of all triangles as R = {(T1, T2) : T1 is similar to T2}, is equivalence relation. Consider three right angle triangles T1 with sides 3, 4, 5,  T2 with sides 5, 12, 13 and T3 with sides 6, 8, 10. Which triangles among T1, T2 and T3 are related? 

**13.** Show that the relation R defined in the set A of all polygons as R = {(P1, P2) : P1 and P2 have same number of sides}, is an equivalence relation. What is the set of all elements in A related to the right angle triangle T with sides 3, 4 and 5? 

**14.** Let L be the set of all lines in XY plane and R be the relation in L defined as R = {(L1, L2) : L1 is parallel to L2}. Show that R is an equivalence relation. Find the set of all lines related to the line _y_ = 2 _x_ + 4. 

Reprint 2026-27 

RELATIONS AND FUNCTIONS 

7 

**15.** Let R be the relation in the set {1, 2, 3, 4} given by R = {(1, 2), (2, 2), (1, 1), (4,4), (1, 3), (3, 3), (3, 2)}. Choose the correct answer. 

   - (A) R is reflexive and symmetric but not transitive. 

   - (B) R is reflexive and transitive but not symmetric. 

   - (C) R is symmetric and transitive but not reflexive. 

   - (D) R is an equivalence relation. 

**16.** Let R be the relation in the set **N** given by R = {( _a_ , _b_ ) : _a_ = _b_ – 2, _b_ > 6}. Choose the correct answer. 

   - (A) (2, 4) ∈ R (B) (3, 8) ∈ R (C) (6, 8) ∈ R (D) (8, 7) ∈ R 

### **1.3  Types of Functions** 

The notion of a function along with some special functions like identity function, constant function, polynomial function, rational function, modulus function, signum function etc. along with their graphs have been given in Class XI. 

Addition, subtraction, multiplication and division of two functions have also been studied. As the concept of function is of paramount importance in mathematics and among other  disciplines as well, we would like to extend our study about function from where we finished earlier. In this section, we would like to study different types of functions. 

Consider the functions _f_ 1, _f_ 2, _f_ 3 and _f_ 4 given by the following diagrams. 

In Fig 1.2, we observe that the images of distinct elements of X1 under the function _f_ 1 are distinct, but the image of two distinct elements 1 and 2 of X1 under _f_ 2 is same, namely _b_ . Further, there are some elements like _e_ and _f_ in X2 which are not images of any element of X1 under _f_ 1, while all elements of X3 are images of some elements of X1 under _f_ 3. The above observations lead to the following definitions: 

**Definition 5** A function _f_ : X → Y is defined to be _one-one_ (or _injective_ ), if the images of distinct elements of X under _f_ are distinct, i.e., for every _x_ 1, _x_ 2 ∈ X, _f_ ( _x_ 1) = _f_ ( _x_ 2) implies _x_ 1 = _x_ 2. Otherwise, _f_ is called _many-one_ . 

The function _f_ 1 and _f_ 4 in Fig 1.2 (i) and (iv) are one-one and the function _f_ 2 and _f_ 3 in Fig 1.2 (ii) and (iii) are many-one. 

**Definition 6** A function _f_ : X → Y is said to be _onto_ (or _surjective_ ), if every element of Y is the image of some element of X under _f_ , i.e., for every _y_ ∈ Y, there exists an element _x_ in X such that _f_ ( _x_ ) = _y_ . 

The function _f_ 3 and _f_ 4 in Fig 1.2 (iii), (iv) are onto and the function _f_ 1 in Fig 1.2 (i) is not onto as elements _e_ , _f_ in X2 are not the image of any element in X1 under _f_ 1. 

Reprint 2026-27 

#### 8 MATHEMATICS 







**Fig 1.2 (i) to (iv)** 

**_Remark_** _f_ : X → Y is onto if and only if Range of _f_ = Y. 

**Definition 7** A function _f_ : X → Y is said to be _one-one_ and _onto_ (or _bijective_ ), if _f_ is both one-one and onto. 

The function _f_ 4 in Fig 1.2 (iv) is one-one and onto. 

**Example 7** Let A be the set of all 50 students of Class X in a school. Let _f_ : A → **N** be function defined by _f_ ( _x_ ) = roll number of the student _x_ . Show that _f_ is one-one but not onto. 

**Solution** No two different students of the class can have same roll number. Therefore, _f_ must be one-one. We can assume without any loss of generality that roll numbers of students are from 1 to 50. This implies that 51 in **N** is not roll number of any student of the class, so that 51 can not be image of any element of X under _f_ . Hence, _f_ is not onto. 

**Example 8** Show that the function _f_ : **N** → **N** , given by _f_ ( _x_ ) = 2 _x_ , is one-one but not onto. 

**Solution** The function _f_ is one-one, for _f_ ( _x_ 1) = _f_ ( _x_ 2) ⇒ 2 _x_ 1 = 2 _x_ 2 ⇒ _x_ 1 = _x_ 2. Further, _f_ is not onto, as for 1 ∈ **N** , there does not exist any _x_ in **N** such that _f_ ( _x_ ) = 2 _x_ = 1. 

Reprint 2026-27 

RELATIONS AND FUNCTIONS 

9 

**Example 9** Prove that the function _f_ : **R** → **R** , given by _f_ ( _x_ ) = 2 _x_ , is one-one and onto. **Solution** _f_ is one-one, as _f_ ( _x_ 1) = _f_ ( _x_ 2) ⇒ 2 _x_ 1 = 2 _x_ 2 ⇒ _x_ 1 = _x_ 2. Also, given any real _<u>y y y</u>_ number _y_ in R, there exists in R such that _f_ ( ) = 2 . ( ) = _y_ . Hence, _f_ is onto. 2 2 2 

**Fig 1.3** 

**Example 10** Show that the function _f_ : **N** → **N** , given by _f_ (1) = _f_ (2) = 1 and _f_ ( _x_ ) = _x_ – 1, for every _x_ > 2, is onto but not one-one. 

**Solution** _f_ is not one-one, as _f_ (1) = _f_ (2) = 1. But _f_ is onto, as given any _y_ ∈ **N** , _y_ ≠ 1, we can choose _x_ as _y_ + 1 such that _f_ ( _y_ + 1) = _y_ + 1 – 1 = _y_ . Also for 1 ∈ **N** , we have _f_ (1) = 1. 

**Example 11** Show that the function _f_ : **R** → **R** , defined as _f_ ( _x_ ) = _x_<sup>2</sup> , is neither one-one nor onto. 

**Solution** Since _f_ (– 1) = 1 = _f_ (1), _f_ is not oneone. Also, the element – 2 in the co-domain **R** is not image of any element _x_ in the domain **R** (Why?). Therefore _f_ is not onto. 

**Example 12** Show that _f_ : **N** → **N** , given by 



is both one-one and onto. 

**Fig 1.4** 

Reprint 2026-27 

10 MATHEMATICS 

**Solution** Suppose _f_ ( _x_ 1) = _f_ ( _x_ 2). Note that if _x_ 1 is odd and _x_ 2 is even, then we will have _x_ 1 + 1 = _x_ 2 – 1, i.e., _x_ 2 – _x_ 1 = 2 which is impossible. Similarly, the possibility of _x_ 1 being even and _x_ 2 being odd can also be ruled out, using the similar argument. Therefore, both _x_ 1 and _x_ 2 must be either odd or even. Suppose both _x_ 1 and _x_ 2 are odd. Then _f_ ( _x_ 1) = _f_ ( _x_ 2) ⇒ _x_ 1 + 1 = _x_ 2 + 1 ⇒ _x_ 1 = _x_ 2. Similarly, if both _x_ 1 and _x_ 2 are even, then also _f_ ( _x_ 1) = _f_ ( _x_ 2) ⇒ _x_ 1 – 1 = _x_ 2 – 1 ⇒ _x_ 1 = _x_ 2. Thus, _f_ is one-one. Also, any odd number 2 _r_ + 1 in the co-domain **N** is the image of 2 _r +_ 2 in the domain **N** and any even number 2 _r_ in the co-domain **N** is the image of 2 _r_ – 1 in the domain **N** . Thus, _f_ is onto. 

**Example 13** Show that an onto function _f_ : {1, 2, 3} → {1, 2, 3} is always one-one. 

**Solution** Suppose _f_ is not one-one. Then there exists two elements, say 1 and 2 in the domain whose image in the co-domain is same. Also, the image of 3 under _f_ can be only one element. Therefore, the range set can have at the most two elements of the co-domain {1, 2, 3}, showing that _f_ is not onto, a contradiction. Hence, _f_ must be one-one. 

**Example 14** Show that a one-one function _f_ : {1, 2, 3} → {1, 2, 3} must be onto. 

**Solution** Since _f_ is one-one, three elements of {1, 2, 3} must be taken to 3 different elements of the co-domain {1, 2, 3} under _f_ . Hence, _f_ has to be onto. 

**_Remark_** The results mentioned in Examples 13 and 14 are also true for an arbitrary finite set X, i.e., a one-one function _f_ : X → X is necessarily onto and an onto map _f_ : X → X is necessarily one-one, for every finite set X. In contrast to this, Examples 8 and 10 show that for an infinite set, this may not be true. In fact, this is a characteristic difference between a finite and an infinite set. 

### **<mark>EXERCISE 1.2</mark>** 

- 1 

- **1.** Show that the function _f_ : **R ∗** → **R ∗** defined by _f_ ( _x_ ) = _x_<sup>is one-one and onto,</sup> 

where **R ∗** is the set of all non-zero real numbers. Is the result true, if the domain **R ∗** is replaced by **N** with co-domain being same as **R ∗** ? 

**2.** Check the injectivity and surjectivity of the following functions: 

   - (i) _f_ : **N** → **N** given by _f_ ( _x_ ) = _x_<sup>2</sup> 

   - (ii) _f_ : **Z** → **Z** given by _f_ ( _x_ ) = _x_<sup>2</sup> 

   - (iii) _f_ : **R** → **R** given by _f_ ( _x_ ) = _x_<sup>2</sup> 

   - (iv) _f_ : **N** → **N** given by _f_ ( _x_ ) = _x_<sup>3</sup> 

   - (v) _f_ : **Z** → **Z** given by _f_ ( _x_ ) = _x_<sup>3</sup> 

**3.** Prove that the Greatest Integer Function _f_ : **R** → **R** , given by _f_ ( _x_ ) = [ _x_ ], is neither one-one nor onto, where [ _x_ ] denotes the greatest integer less than or equal to _x_ . 

Reprint 2026-27 

RELATIONS AND FUNCTIONS 

11 

**4.** Show that the Modulus Function _f_ : **R** → **R** , given by _f_ ( _x_ ) = | _x_ |, is neither oneone nor onto, where | _x_ | is _x_ , if _x_ is positive or 0 and | _x_ | is – _x_ , if _x_ is negative. 

**5.** Show that the Signum Function _f_ : **R** → **R** , given by 



is neither one-one nor onto. 

**6.** Let A = {1, 2, 3}, B = {4, 5, 6, 7} and let _f_ = {(1, 4), (2, 5), (3, 6)} be a function from A to B. Show that _f_ is one-one. 

**7.** In each of the following cases, state whether the function is one-one, onto or bijective. Justify your answer. 





**8.** Let A and B be sets. Show that _f_ : A × B → B × A such that _f_ ( _a_ , _b_ ) = ( _b_ , _a_ ) is bijective function. 



State whether the function _f_ is bijective. Justify your answer. 



**11.** Let _f_ : **R** → **R** be defined as _f_ ( _x_ ) = _x_<sup>4</sup> . Choose the correct answer. (A) _f_ is one-one onto (B) _f_ is many-one onto 

   - (C) _f_ is one-one but not onto (D) _f_ is neither one-one nor onto. 

**12.** Let _f_ : **R** → **R** be defined as _f_ ( _x_ ) = 3 _x_ . Choose the correct answer. 

   - (A) _f_ is one-one onto (B) _f_ is many-one onto 

   - (C) _f_ is one-one but not onto (D) _f_ is neither one-one nor onto. 

Reprint 2026-27 

12 MATHEMATICS 

### **1.4  Composition of Functions and Invertible Function** 

**Definition 8** Let _f_ : A → B and _g_ : B → C be two functions. Then the composition of _f_ and _g_ , denoted by _gof_ , is defined as the function _gof_ : A → C given by 

_gof_ ( _x_ ) = _g_ ( _f_ ( _x_ )), ∀ _x_ ∈ A. 

**Fig 1.5** 

**Example 15** Let _f_ : {2, 3, 4, 5} → {3, 4, 5, 9} and _g_ : {3, 4, 5, 9} → {7, 11, 15} be functions defined as _f_ (2) = 3, _f_ (3) = 4, _f_ (4) = _f_ (5) = 5 and _g_ (3) = _g_ (4) = 7 and _g_ (5) = _g_ (9) = 11. Find _gof_ . 

**Solution** We have _gof_ (2) = _g_ ( _f_ (2)) = _g_ (3) = 7, _gof_ (3) = _g_ ( _f_ (3)) = _g_ (4) = 7, _gof_ (4) = _g_ ( _f_ (4)) = _g_ (5) = 11 and _gof_ (5) = _g_ (5) = 11. 

**Example 16** Find _gof_ and _fog_ , if _f_ : **R** → **R** and _g_ : **R** → **R** are given by _f_ ( _x_ ) = cos _x_ and _g_ ( _x_ ) = 3 _x_<sup>2</sup> . Show that _gof_ ≠ _fog_ . 

**Solution** We have _gof_ ( _x_ ) = _g_ ( _f_ ( _x_ )) = _g_ (cos _x_ ) = 3 (cos _x_ )<sup>2</sup> = 3 cos<sup>2</sup> _x_ . Similarly, _fog_ ( _x_ ) = _f_ ( _g_ ( _x_ )) = _f_ (3 _x_<sup>2</sup> ) = cos (3 _x_<sup>2</sup> ). Note that 3cos<sup>2</sup> _x_ ≠ cos 3 _x_<sup>2</sup> , for _x_ = 0. Hence, _gof_ ≠ _fog_ . 

**Definition 9** A function _f_ : X → Y is defined to be _invertible_ , if there exists a function _g_ : Y → X such that _gof_ = IX and _fog_ = IY. The function _g_ is called the _inverse of f_ and is denoted by _f_<sup>–1</sup> . 

Thus, if _f_ is invertible, then _f_ must be one-one and onto and conversely, if _f_ is one-one and onto, then _f_ must be invertible. This fact significantly helps for proving a function _f_ to be invertible by showing that _f_ is one-one and onto, specially when the actual inverse of _f_ is not to be determined. 

**Example 17** Let _f_ : **N** → Y be a function defined as _f_ ( _x_ ) = 4 _x_ + 3, where, Y = { _y_ ∈ **N** : _y_ = 4 _x_ + 3 for some _x_ ∈ **N** }. Show that _f_ is invertible. Find the inverse. 

**Solution** Consider an arbitrary element _y_ of Y. By the definition of Y, _y_ = 4 _x_ + 3, 

<u>(</u> _<u>y</u>_ − 3) for some _x_ in the domain **N** . This shows that _x_ = . Define _g_ : Y → **N** by 4 

Reprint 2026-27 

RELATIONS AND FUNCTIONS 

13 





and _fog_ = IY, which implies that _f_ is invertible and _g_ is the inverse of _f_ . 

### **_Miscellaneous Examples_** 

**Example 18** If R1 and R2 are equivalence relations in a set A, show that R1 ∩ R2 is also an equivalence relation. 

**Solution** Since R1 and R2 are equivalence relations, ( _a_ , _a_ ) ∈ R1, and ( _a_ , _a_ ) ∈ R2 ∀ _a_ ∈ A. This implies that ( _a_ , _a_ ) ∈ R1 ∩ R2, ∀ _a_ , showing R1 ∩ R2 is reflexive. Further, ( _a_ , _b_ ) ∈ R1 ∩ R2 ⇒ ( _a_ , _b_ ) ∈ R1 and ( _a_ , _b_ ) ∈ R2 ⇒ ( _b_ , _a_ ) ∈ R1 and ( _b_ , _a_ ) ∈ R2 ⇒ ( _b_ , _a_ ) ∈ R1 ∩ R2, hence, R1 ∩ R2 is symmetric. Similarly, ( _a_ , _b_ ) ∈ R1 ∩ R2 and ( _b_ , _c_ ) ∈ R1 ∩ R2 ⇒ ( _a_ , _c_ ) ∈ R1 and ( _a_ , _c_ ) ∈ R2 ⇒ ( _a_ , _c_ ) ∈ R1 ∩ R2. This shows that R1 ∩ R2 is transitive. Thus, R1 ∩ R2 is an equivalence relation. 

**Example 19** Let R be a relation on the set A of ordered pairs of positive integers defined by ( _x_ , _y_ ) R ( _u_ , _v_ ) if  and only if _xv_ = _yu_ . Show that R is an equivalence relation. 

**Solution** Clearly, ( _x_ , _y_ ) R ( _x_ , _y_ ), ∀ ( _x_ , _y_ ) ∈ A, since _xy_ = _yx_ . This shows that R is reflexive. Further, ( _x_ , _y_ ) R ( _u_ , _v_ ) ⇒ _xv_ = _yu_ ⇒ _uy_ = _vx_ and hence ( _u_ , _v_ ) R ( _x_ , _y_ ). This shows that R is symmetric. Similarly, ( _x_ , _y_ ) R ( _u_ , _v_ ) and ( _u_ , _v_ ) R ( _a_ , _b_ ) ⇒ _xv_ = _yu_ and 

_a a b a ub_ = _va_ ⇒ _xv_ = _yu_ ⇒ _xv_ = _yu_ ⇒ _xb_ = _ya_ and hence ( _x_ , _y_ ) R ( _a_ , _b_ ). Thus, R _u u v u_ is transitive. Thus, R is an equivalence relation. 

**Example 20** Let X = {1, 2, 3, 4, 5, 6, 7, 8, 9}. Let R1 be a relation in X given by R1 = {( _x_ , _y_ ) : _x_ – _y_ is divisible by 3} and R2 be another relation on X given by R2 = {( _x_ , _y_ ): { _x_ , _y_ } ⊂ {1, 4, 7}} or { _x_ , _y_ } ⊂ {2, 5, 8} or { _x_ , _y_ } ⊂ {3, 6, 9}}. Show that R1 = R2. 

**Solution** Note that the characteristic of sets {1, 4, 7}, {2, 5, 8} and {3, 6, 9} is that difference between any two elements of these sets is a multiple of 3. Therefore, ( _x_ , _y_ ) ∈ R1 ⇒ _x_ – _y_ is a multiple of 3 ⇒ { _x_ , _y_ } ⊂ {1, 4, 7} or { _x_ , _y_ } ⊂ {2, 5, 8} or { _x_ , _y_ } ⊂ {3, 6, 9} ⇒ ( _x_ , _y_ ) ∈ R2. Hence, R1 ⊂ R2. Similarly, { _x_ , _y_ } ∈ R2 ⇒ { _x_ , _y_ } 

Reprint 2026-27 

14 MATHEMATICS 

⊂ {1, 4, 7} or { _x_ , _y_ } ⊂ {2, 5, 8} or  { _x_ , _y_ } ⊂ {3, 6, 9} ⇒ _x_ – _y_ is divisible by 3 ⇒ { _x_ , _y_ } ∈ R1. This shows that R2 ⊂ R1. Hence, R1 = R2. 

**Example 21** Let _f_ : X → Y be a function. Define a relation R in X given by R = {( _a_ , _b_ ): _f_ ( _a_ ) = _f_ ( _b_ )}. Examine whether R is an equivalence relation or not. 

**Solution** For every _a_ ∈ X, ( _a_ , _a_ ) ∈ R, since _f_ ( _a_ ) = _f_ ( _a_ ), showing that R is reflexive. Similarly, ( _a_ , _b_ ) ∈ R ⇒ _f_ ( _a_ ) = _f_ ( _b_ ) ⇒ _f_ ( _b_ ) = _f_ ( _a_ ) ⇒ ( _b_ , _a_ ) ∈ R. Therefore, R is symmetric. Further, ( _a_ , _b_ ) ∈ R and ( _b_ , _c_ ) ∈ R ⇒ _f_ ( _a_ ) = _f_ ( _b_ ) and _f_ ( _b_ ) = _f_ ( _c_ ) ⇒ _f_ ( _a_ ) = _f_ ( _c_ ) ⇒ ( _a_ , _c_ ) ∈ R, which implies that R is transitive. Hence, R is an equivalence relation. 

**Example 22** Find the number of all one-one functions from set A = {1, 2, 3} to itself. 

**Solution** One-one function from {1, 2, 3} to itself is simply a permutation on three symbols 1, 2, 3. Therefore, total number of one-one maps from {1, 2, 3} to itself is same as total number of permutations on three symbols 1, 2, 3 which is 3! = 6. 

**Example 23** Let A = {1, 2, 3}. Then show that  the number of relations containing (1, 2) and (2, 3) which are reflexive and transitive but not symmetric is three. 

**Solution** The smallest relation R1 containing (1, 2) and (2, 3) which is reflexive and transitive but not symmetric is {(1, 1), (2, 2), (3, 3), (1, 2), (2, 3), (1, 3)}. Now, if we add the pair (2, 1) to R1 to get R2, then the relation R2 will be reflexive, transitive but not symmetric. Similarly, we can obtain R3 by adding (3, 2) to R1 to get the desired relation. However, we can not add two pairs (2, 1), (3, 2) or single pair (3, 1) to R1 at a time, as by doing so, we will be forced to add the remaining pair in order to maintain transitivity and in the process, the relation will become symmetric also which is not required. Thus, the total number of desired relations is three. 

**Example 24** Show that the number of equivalence relation in the set {1, 2, 3} containing (1, 2) and (2, 1) is two. 

**Solution** The smallest equivalence relation R1 containing (1, 2) and (2, 1) is {(1, 1), (2, 2), (3, 3), (1, 2), (2, 1)}. Now we are left with only 4 pairs namely (2, 3), (3, 2), (1, 3) and (3, 1). If we add any one, say (2, 3) to R1, then for symmetry we must add (3, 2) also and now for transitivity we are forced to add (1, 3) and (3, 1). Thus, the only equivalence relation bigger than R1 is the universal relation. This shows that the total number of equivalence relations containing (1, 2) and (2, 1) is two. 

**Example 25** Consider the identity function I **N** : **N** → **N** defined as I **N** ( _x_ ) = _x_ ∀ _x_ ∈ **N** . Show that although I **N** is onto but I **N** + I **N** : **N** → **N** defined as 

(I **N** + I **N** ) ( _x_ ) = I **N** ( _x_ ) + I **N** ( _x_ ) = _x_ + _x_ = 2 _x_ is not onto. 

Reprint 2026-27 

RELATIONS AND FUNCTIONS 

15 

**Solution** Clearly I **N** is onto. But I **N** + I **N** is not onto, as we can find an element 3 in the co-domain **N** such that there does not exist any _x_ in the domain **N** with (I **N** + I **N** ) ( _x_ ) = 2 _x_ = 3. 





⎡ π ⎤ **Solution** Since for any two distinct elements _x_ 1 and _x_ 2 in ⎢0, ⎥ , sin _x_ 1 ≠ sin _x_ 2 and ⎣ 2 ⎦ 

cos _x_ 1 ≠ cos _x_ 2, both _f_ and _g_ must be one-one. But ( _f_ + _g_ ) (0) = sin 0 + cos 0 = 1 and 



### **_Miscellaneous Exercise on Chapter 1_** 



_x_ ∈ **R** is one one and onto function. 

**2.** Show that the function _f_ : **R** → **R** given by _f_ ( _x_ ) = _x_<sup>3</sup> is injective. 

**3.** Given a non empty set X, consider P(X) which is the set of all subsets of X. Define the relation R in P(X) as follows: 

For subsets A, B in P(X), ARB if and only if A ⊂ B. Is R an equivalence relation on P(X)? Justify your answer. 

**4.** Find the number of all onto functions from the set {1, 2, 3,......, _n_ } to itself. 

**5.** Let A = {– 1, 0, 1, 2}, B = {– 4, – 2, 0, 2} and _f_ , _g_ : A → B be functions defined 



Justify your answer. (Hint: One may note that two functions _f_ : A → B and _g_ : A → B such that _f_ ( _a_ ) = _g_ ( _a_ ) ∀ _a_ ∈ A, are called equal functions). 

Reprint 2026-27 

#### 16 MATHEMATICS 

**6.** Let A = {1, 2, 3}. Then number of relations containing (1, 2) and (1, 3) which are reflexive and symmetric but not transitive is 

   - (A) 1 (B) 2 (C) 3 (D) 4 

**7.** Let A = {1, 2, 3}. Then number of equivalence relations containing (1, 2) is (A) 1 (B) 2 (C) 3 (D) 4 

### **_Summary_** 

In this chapter, we studied different types of relations and equivalence relation, composition of functions, invertible functions and binary operations. The main features of this chapter are as follows: 

- ® _Empty relation_ is the relation R in X given by R = φ ⊂ X × X. 

- ® _Universal relation_ is the relation R in X given by R = X × X. 

- ® _Reflexive relation_ R in X is a relation with ( _a_ , _a_ ) ∈ R ∀ _a_ ∈ X. 

- ® _Symmetric relation_ R in X is a relation satisfying ( _a_ , _b_ ) ∈ R implies ( _b_ , _a_ ) ∈ R. 

- ® _Transitive relation_ R in X is a relation satisfying ( _a_ , _b_ ) ∈ R and ( _b_ , _c_ ) ∈ R implies that ( _a_ , _c_ ) ∈ R. 

- ® _Equivalence relation_ R in X is a relation which is reflexive, symmetric and transitive. 

- ® _Equivalence class_ [ _a_ ] containing _a_ ∈ X for an equivalence relation R in X is the subset of X containing all elements _b_ related to _a_ . 

- ® A function _f_ : X → Y is _one-one_ (or _injective_ ) if 

   - _f_ ( _x_ 1) = _f_ ( _x_ 2) ⇒ _x_ 1 = _x_ 2 ∀ _x_ 1, _x_ 2 ∈ X. 

- ® A function _f_ : X → Y is _onto_ (or _surjective_ ) if given any _y_ ∈ Y, ∃ _x_ ∈ X such that _f_ ( _x_ ) = _y_ . 

- ® A function _f_ : X → Y is _one-one and onto_ (or _bijective_ ), if _f_ is both one-one and onto. 

- ® Given a finite set X, a function _f_ : X → X is one-one (respectively onto) if and only if _f_ is onto (respectively one-one). This is the characteristic property of a finite set. This is not true for infinite set 

Reprint 2026-27 

RELATIONS AND FUNCTIONS 

17 

### **_Historical Note_** 

The concept of function has evolved over a long period of time starting from R. Descartes (1596-1650), who used the word ‘function’ in his manuscript “ _Geometrie_ ” in 1637 to mean some positive integral power _x_<sup>_n_</sup> of a variable _x_ while studying geometrical curves like hyperbola, parabola and ellipse. James Gregory (1636-1675) in his work “ _Vera Circuli et Hyperbolae Quadratura_ ” (1667) considered function as a quantity obtained from other quantities by successive use of algebraic operations or by any other operations. Later G. W. Leibnitz (1646-1716) in his manuscript “ _Methodus tangentium inversa, seu  de functionibus_ ” written in 1673 used the word ‘function’ to mean a quantity varying from point to point on a curve such as the coordinates of a point on the curve, the slope of the curve, the tangent and the normal to the curve at a point. However, in his manuscript “ _Historia_ ” (1714), Leibnitz used the word ‘function’ to mean quantities that depend on a variable. He was the first to use the phrase ‘function of _x_ ’. John Bernoulli (1667-1748) used the notation φ _x_ for the first time in 1718 to indicate a function of _x_ . But the general adoption of symbols like _f_ , F, φ, ψ ... to represent functions was made by Leonhard Euler (1707-1783) in 1734 in the first part of his manuscript “ _Analysis Infinitorium_ ”. Later on, Joeph Louis Lagrange (1736-1813) published his manuscripts “ _Theorie des functions analytiques_ ” in 1793, where he discussed  about analytic function and used the notion _f_ ( _x_ ), F( _x_ ), φ ( _x_ ) etc. for different function of _x_ . Subsequently, Lejeunne Dirichlet (1805-1859) gave the definition of function which was being used till the set theoretic definition of function presently used, was given after set theory was developed by Georg Cantor (1845-1918). The set theoretic definition of function known to us presently is simply an abstraction of the definition given by Dirichlet in a rigorous manner. 

**— — v** 

Reprint 2026-27 

